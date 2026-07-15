---
status: implemented
priority: P1
---

# Shape-driven class merging

## Problem

TeaCSS 的 runtime merge 本来负责组合 clsx 风格输入，并按 condition、important 和声明冲突关系删除被覆盖的 token。通用 `@teacss/merge` 已经基本遵守这个边界，但 standard preset 为了避免无效 token 删除较早的有效 token，又在 merge plugin 中加入了大量值合法性判断。

这使 `@teacss/preset-standard/merge` 同时承担了两个职责：

1. 判断两个 token 是否占用相同的冲突 footprint。
2. 判断 token 的值能否被当前 standard rules 生成成 CSS。

第二项职责与 generator 的 rule matching 和 value normalization 重叠。枚举白名单、数值范围、单位、颜色、CSS 函数、opacity modifier、任意值内容和 CSS variable 形式都可能在 rule 与 merge 两侧分别演进。结果是 merge 需要持续追随完整词汇和 CSS grammar，容易与实际生成行为漂移，也让一个面向组件渲染热路径的同步工具承担大量正则、集合和字符串解析成本。

当前 validity-aware 行为还形成了一个不够直接的契约：

```ts
cn("p:4", "p:invalid");
// 当前保留两个 token，因为后者被 merge 判为无效
```

调用者必须知道 merger 对每个 utility value 的认识程度，才能预测是否发生覆盖。自定义 theme key、未来 CSS 值和新 preset 也可能因为 merger 与 generator 的知识不同而得到意外结果。

TeaCSS 需要一个更小、更稳定的 merge 职责：merge 只回答 cascade 冲突问题，不回答 CSS 是否有效。

## Proposed direction

将 TeaCSS 的 runtime merge 定义为 **shape-driven conflict resolution**：

> Merge 根据 token 的语法形态和声明冲突 footprint 决定覆盖关系，不判断值最终能否生成 CSS。

合并过程只依赖以下信息：

- clsx 输入展开后的 token 顺序。
- token 是 keyword 还是 `property:value` declaration。
- condition 序列及其顺序。
- important 标记。
- preset 提供的冲突 atoms，以及 shorthand、longhand、recipe 和 composer state 之间的覆盖关系。
- 仅在确定声明 footprint 确有必要时使用的结构判别信息。

值是否合法不再影响 token 是否参与合并。只要 token 能被现有 token parser 识别为某种形态，它就按该形态参与覆盖：

```ts
cn("p:4", "p:invalid");
// => "p:invalid"

cn("d:block", "d:unknown");
// => "d:unknown"

cn("p:4", "p:");
// => "p:"
```

如果获胜 token 随后不能匹配 generator rule，它可能不生成 CSS。Merge 不回退到此前被它覆盖的 token，也不承担容错恢复。这是新方向的明确公开契约，而不是需要修补的例外。

### Parser boundary

`parseClassToken` 是 merge 唯一的 TeaCSS class-token 结构解析器。现有 Core `expandGroups` 和 input tokenization 仍在它之前运行；本提案不改变这两个既有边界，也不把它们视为另一套 class-token parser。进入 token pipeline 的非空原始字符串直接继承 `parseClassToken` 现有的 pure、total、lenient 边界：无论括号是否平衡、字段是否为空或 rule 能否识别，merge 都使用它返回的 declaration / keyword、property、value、important 和 condition 结果，不再判断原始字符串是否“足够稳定”。

因此 merge 不增加 structural-malformed detector、opaque fallback parser，或另一套 `property:value` / keyword / condition / important 切分逻辑。若 `parseClassToken` 把输入解析为 declaration，merge 就基于该 property 和 value 查找 footprint；若它解析为 keyword，merge 就基于 body 查找 footprint。输入是否合法仍由后续 rule matching / generation 决定。

Preset plugin 可以在该统一解析结果之上识别自己拥有的 vocabulary shape，例如判断解析后的 `icon` property 与 value 是否满足 canonical icon grammar；但不能重新切分或覆盖 Core 已给出的 property、value、condition 或 important。未被 plugin grammar 声明的 token 是否 opaque，是 vocabulary ownership 的结果，不是第二套 TeaCSS lexical parser 的结果。

本文区分两类输入：

- **structural-malformed**：括号不平衡、空字段或其他仍由 `parseClassToken` lenient 解析的 class-token 结构；merge 直接使用解析结果，不增加拒绝或 opaque fallback。
- **vocabulary-unclaimed**：Core 已完成结构解析，但 token 不满足某个 preset 明确拥有的 lexical grammar，例如 non-canonical `icon:*`；preset 可以明确把它标为 opaque。

Raw token transforms 在结构解析之前完成。Transforms 得到最终 raw list 后，merge 为每个 distinct raw 建立并复用唯一 readonly parsed view，同时为 raw list 中的每次出现保留独立、稳定的 occurrence identity 和原始 ordinal。相同 raw 可以共享解析结果，但在发生 exact dedupe、sequence finalization 或 conflict resolution 之前不能合并为同一个 occurrence。Shape classification、sequence finalization、pair resolution 和 ranking 都消费这些共享视图与 occurrence identities，不得再次实现或重复调用 class-token parser。若现有 third-party token transform 通过 context 提前查看某个 raw token，同一次 run 后续遇到相同 raw 时必须复用同一解析结果。

`tokens` transform 的输入是已经完成 group expansion 与 whitespace tokenization 的 readonly raw token list；输出同样是 readonly list，且每个元素必须是一个非空、无 whitespace 的单独 raw token string。空数组是合法结果，表示删除全部 tokens；一个输入需要改写成多个 token 时，hook 必须返回多个数组元素。Transforms 完成后不会重新运行 whitespace splitting 或 group expansion，因此不能用单个 `"p:1 m:2"` 元素请求 Core 再次切分；无 whitespace 的 group-like string 也只作为一个 raw token 交给 `parseClassToken`，不会被识别或展开为 group。空字符串元素、非字符串元素、含 whitespace 的元素或非数组结果属于 plugin protocol violation，而不是 structural-malformed TeaCSS token；这项 boundary check 不检查 group 或 class grammar，不构成第二套 class-token parser。

### Shape boundary

“只按形态合并”不等于“只比较 prefix”。TeaCSS 的一部分有效 token 会根据字面结构写入不同的声明或 composer state。为了保持有效输入的冲突结果正确，merge 可以读取 **会改变 footprint 的结构 discriminator**，但不能据此评价值是否合法。

允许保留的结构判别包括：

- 一个完整 token 属于 keyword、declaration、conditioned declaration 或 important declaration。
- 一个 prefix 对应单一属性、多个 longhand、轴向子集、recipe 或 composer state。
- `transition:` 的 preset 形态与完整 shorthand 形态具有不同 footprint。
- `translate:` / `scale:` 的分量个数会改变其轴向 footprint。
- `space-*:*` 的普通值形态和 `reverse` composer state 不同。
- gradient stop 的普通字段与 `none` reset 形态不同。
- CSS-wide reset、raw property replacement 或其他明确 reset marker 会把局部 composer footprint 提升为完整属性 footprint。

禁止在 merge 中保留的合法性判断包括：

- direct enum 是否属于当前 allowlist。
- 数字是否为整数、非负数或位于规定范围内。
- 单位、长度、角度、时间、百分比或 resolution 是否符合 CSS grammar。
- color、shadow、filter、gradient、easing 或其他 CSS 函数内容是否有效。
- opacity modifier、fraction 或 arbitrary value 的内容是否能被 rule 接受。
- theme key、icon 名称或外部资源是否真实存在。
- 某个无效值是否应该被隔离，以免覆盖此前的有效 token。

判断标准只有一个：**如果移除这项检查后，两个 generator-valid token 的声明 footprint 仍然可以正确确定，那么这项检查属于 validity，应从 merge 删除。**

### Shape resolution order

每个 token 的 footprint 按固定顺序确定：

1. 使用 `parseClassToken` 得到唯一结构视图。
2. Preset plugin 根据自己拥有的 lexical grammar 返回 claimed footprint、明确的 opaque 结果，或 unhandled。
3. 对已拥有的 prefix，只有会改变 footprint 的结构 discriminator 可以覆盖默认结果。
4. Discriminator 未命中时，使用该 prefix 预先声明的 `defaultFootprint`；不能因为 value 不被 rule 接受而临时转为 opaque。
5. 没有任何 preset metadata 或 hook 处理时，使用 generic merger 的 keyword / same-prefix fallback。

每个具有多种有效 footprint 的 preset prefix 都必须有唯一、静态的 `defaultFootprint`。后续 spec 负责枚举这些 prefix 和对应 atoms，但不能再选择不同的 fallback 理念。例如，`transition:` 的已知 preset token 使用 preset footprint，其他 value—including empty 或 unsupported value—使用完整 shorthand 的默认 footprint；`scale:` 未识别出三分量或完整 reset marker 时使用它的默认 XY footprint。

```ts
cn("transition-delay:100", "transition:foo");
// "transition:foo"

cn("scale-x:2", "scale:foo");
// "scale:foo"
```

Non-canonical `icon:*` 是由 icon preset 明确声明的 vocabulary-unclaimed / opaque 边界，不是 default-footprint 规则的例外推断。Standard preset 的 unknown、unsupported 或 empty value 则不能仅因 generator legality 而获得 opaque 保护。

Opaque 是 terminal footprint classification：它不再进入其他 preset metadata、generic same-prefix fallback、pair resolver 或 sequence finalizer。不同 raw opaque tokens 互不冲突并按原顺序保留；完整 raw string 完全相同的 opaque duplicates 按 exact identity 折叠，并明确保留最后一次 occurrence，与普通 same-footprint last-wins 的位置语义一致。Condition 和 important 属于 raw identity，因此任一部分不同都不是相同 opaque token。

Opaque 必须由专用 classification result 表达，不能通过基于 raw string 拼接 synthetic conflict atom 来模拟。Classification hook 的 unhandled、footprint 和 opaque 三种结果必须无歧义：`null` 只表示 unhandled，footprint 必须包含至少一个非空 atom，opaque 使用独立 marker / variant。具体 TypeScript 表示由后续 spec 决定，但空 atom set、空 atom string 和 raw-derived opaque atom 均不属于支持的 contract。

### Conflict contract

在同一 condition 序列内：

- footprint 相同且 important 状态相同时，后出现的 token 获胜。
- important token 继续覆盖相同 footprint 的非-important token，不受输入顺序影响。
- precise overlap 继续保留“较早的宽 footprint + 较晚的窄 footprint”，并删除被较晚宽 footprint 完整覆盖的较早窄 footprint。
- condition 序列不同或顺序不同的 token 不互相合并。
- 无效、未知或空值不获得特殊保护，按照其 prefix 和结构 footprint 正常参与上述规则。

代表性行为如下：

```ts
cn("p:4", "p:invalid");
// "p:invalid"

cn("p:invalid", "p:4");
// "p:4"

cn("p-x:4", "p:invalid");
// "p:invalid"

cn("p:4", "p-x:invalid");
// "p:4 p-x:invalid"

cn("p:4!", "p:invalid");
// "p:4!"

cn("p:4@hover", "p:invalid");
// "p:4@hover p:invalid"

cn("p:4@hover", "p:invalid@hover");
// "p:invalid@hover"
```

完整 shorthand 和 reset recipe 同样按已声明的 footprint 合并，而不先验证值。例如，一个形态上覆盖 flex 三个 longhand 的 `flex:*` 应按该 footprint 参与合并，即使它的值最终不会生成 CSS。

### Sequence-level reset semantics

部分 composer 语义依赖三个或更多 token 的顺序，不能只靠孤立 pair 的静态 containment 表达。Shape-driven merge 继续保留这些 sequence-level 行为，但判定依据必须是 reset / raw replacement 的结构形态，而不是 value legality。

- Raw `filter:*` / `backdrop-filter:*` declaration 是对应完整 property surface 的 replacement barrier；只要 shape 成立，即使 value 最终不生成 CSS，也按 barrier 参与 important 和顺序处理。
- `shadow:*` / `inset-shadow:*` 只有明确的 CSS-wide reset marker 才提升为完整 property reset；普通 theme-like value 继续属于 composer layer，不通过 theme existence 判断。
- 一个较早的 important barrier 被较晚、相同 condition 的 important composer component supersede 时，barrier 及它此前遮蔽的 composer state 可以删除，同时保留 barrier 之后仍有效的非冲突 token。
- `all:*` 不进入这套 sequence cleanup；它仍只和其他 `all:*` 合并。

```ts
cn("filter:none!", "brightness:50", "blur:2!");
// "brightness:50 blur:2!"

cn("filter:invalid!", "brightness:50", "blur:2!");
// "brightness:50 blur:2!"

cn("shadow:inherit!", "inset-shadow:1x", "shadow-outline-width:1!");
// "inset-shadow:1x shadow-outline-width:1!"
```

这些结果是 preset-owned merge semantics 的正式组成部分，必须由 preset 自身的 plugin 提供，并在 plugin composition 后保持稳定。后续 spec 需要用 direct sequence assertions 锁定 raw replacement、CSS-wide reset、important、condition 和 barrier 前后 token 的矩阵。

Sequence finalizer 在 footprint / opaque classification 完成后运行，只允许基于 readonly classified occurrences 标记或删除当前 surviving、non-opaque token，不能创建、改写或重排 raw token。Finalizer 必须按稳定 occurrence identity 指定删除目标，不能按 raw string 删除，以免相同 raw 的多次出现产生歧义；后一个 finalizer 看到前一个 finalizer 处理后的 surviving occurrences。所有 survivors 直接进入 pair resolution，避免 finalization 后重新 parse 或重新 classify，也防止 finalizer 演变成第二套 transformer pipeline。

Core 只强制 finalizer 返回的 occurrence identity 当前存在、尚未删除且不是 opaque；它不为每个 classified occurrence 增加 runtime owner tracking，也不把 shared static metadata dedupe 解释为 ownership。Official finalizer “只处理自己 vocabulary”是官方 plugin 的 conformance rule，由 direct tests 和 permutation audit 保证。Third-party finalizer 可以观察并删除任意 surviving non-opaque occurrence，其结果继续遵守公开的 plugin 顺序；需要更严格隔离的调用方应只组合受信任 plugins，而不是期待 merger 提供权限边界。

### Conservative `all:*` boundary

`all:*` 采用一个有意保守的边界：它只和其他 `all:*` 合并，不再跨属性删除任何 utility。

- 所有 `all:<value>` 都属于同一个 `all` conflict group，包括 unsupported、invalid 和 empty values。
- 相同 condition 序列下，`all:*` 之间继续遵守 last-wins 和 important。
- `all:*` 不删除其他 prefix 的 token，其他 prefix 的 token 也不删除 `all:*`。
- Generator 继续独立决定一个 `all:*` value 是否生成 CSS。

```ts
cn("all:initial", "all:invalid");
// "all:invalid"

cn("all:unset!", "all:invalid");
// "all:unset!"

cn("d:block", "all:unset");
// "d:block all:unset"

cn("all:unset", "d:block");
// "all:unset d:block"
```

该边界有意保留可能已被 CSS cascade 覆盖的冗余 token。相比根据 value、static rule proof、theme dependency、composer state 和 CSS exceptions 推断 `all:*` 能删除什么，保留 token 更容易预测，也不会因为无效或未来值而错误删除有效 utility。

### Official icon plugin boundary

官方 icon merge plugin 保留识别 canonical icon token 及其共享 conflict footprint 所必需的 lexical grammar：`icon:<collection>-<name>[?<mode>]`，其中 mode 仍是 `mask`、`bg` 或 `auto`。

- Lexically canonical 的 `icon:*` token 共享同一个 icon footprint，并继续遵守 condition、last-wins 和 important。
- Collection 或 icon 是否真实存在，不影响 merge。只要 lexical shape 正确，即使资源无法加载，token 仍按 canonical icon token 合并。
- Merge 不调用 icon loader，不查询 collection registry，也不验证远程资源。
- 不符合 canonical grammar 的 `icon:*` 不进入共享 icon footprint，并作为 opaque token 保留，不能删除一个 canonical icon token。

```ts
cn("icon:carbon-sun", "icon:not-real-name");
// "icon:not-real-name"

cn("icon:carbon-sun", "icon:test:tea");
// "icon:carbon-sun icon:test:tea"

cn("icon:carbon-sun", "icon:test-tea?bogus");
// "icon:carbon-sun icon:test-tea?bogus"
```

这里检查的是 token 是否属于 icon vocabulary 及其 conflict footprint，而不是对应资源是否有效。Non-canonical icon-like strings 没有被赋予“无效 icon”的语义，只是作为 vocabulary-unclaimed token 没有进入 canonical icon group。

### Preset-owned merge modules

每个 preset 都必须拥有完整、独立、可组合的 merge surface，并从自己的 `/merge` subpath 至少导出：

- 一个命名的 `MergerPlugin`，例如 `standardMergePlugin` 或 `iconMergePlugin`。
- 一个只绑定该 preset plugin 的零配置 `cn`。

Preset plugin 是该 vocabulary merge 语义的单一来源，必须自包含 static conflict metadata、必要的 shape discriminator、pair-resolution behavior 和 sequence-level finalization。调用者组合 preset 时，不应再单独获取或传递该 preset 的隐藏 conflict table，也不应依赖 preset factory 插入额外的隐藏 finalizer。

`MergerPlugin` 因此允许携带可在 merger 创建时预编译的 readonly static `ConflictMeta`。现有 group / resolve / tokens hooks 继续处理无法由静态表表达的 shape behavior；同时提供一个 preset-owned sequence finalization capability，在所有 token-transform hooks 完成、建立 parsed occurrences 并完成 footprint / opaque classification 之后、pair resolution 之前运行。具体字段命名由后续 spec 决定，但这个阶段边界属于公开契约。低层 `createMerger({ conflicts })` 仍保留给不使用 preset plugin 的 custom merger。

Dynamic hook 顺序继续保持现有可观察语义：

1. `tokens` transforms 按 plugin array 顺序运行，每个 hook 接收前一个 hook 的输出。
2. Merge 对 transforms 的最终 raw list 为每个 distinct raw 建立并复用 readonly parsed view，并为每次出现建立稳定 occurrence identity。
3. `group` / classification hooks 按 plugin array 顺序查询，第一个非 `null` 结果获胜；opaque 结果立即终止该 occurrence 的后续 classification。
4. Static metadata 只在所有 dynamic classification hooks 都 unhandled 时提供 footprint，仍未处理的 token 使用 generic fallback。
5. 完整 raw identity 相同的 opaque duplicates 保留最后一次 occurrence，其余 opaque occurrences 不进入后续 hooks。
6. Sequence finalizers 按 plugin array 顺序运行，只能通过 occurrence identity 删除当前 surviving、non-opaque occurrence；后一个 finalizer 看到前一个的 survivors。
7. Pair `resolve` hooks 对 surviving conflicts 按 plugin array 顺序查询，第一个非 `null` 结果获胜，然后回到 default resolution。

所有 plugin hooks 都是无 receiver 的 pure callables，公开 TypeScript contract 使用 `this: void`。当前实现通过 `plugin.group(...)` 等 method syntax 产生的 incidental `this === plugin` 不属于继续保留的行为；hook 必须通过显式 closure 捕获 immutable state。这个决定使 creation-time hook-reference snapshot 不需要复制、绑定或暴露 plugin object，也避免 `this` mutation 绕过 cache contract。

这使 `standardMergePlugin` 可以保持 group / resolve 的既有优先级，同时在其他 plugin 完成 token rewrite 后执行自己的 important reset-barrier cleanup。`createStandardMerger` 不再需要把 standard semantics 拆成公开 plugin、私有 finalizer 和特殊 composition wrapper。

Static composition 在 merger 创建时遵守以下规则：

- Plugin `name` 在同一个 merger 内必须唯一；重复注册在创建时失败。
- Collision identity 是 `(token kind, lexical key)`，其中 keyword 与 declaration 是独立 namespace；同一 identity 声明相同 atom set 时去重，声明不同 atom set 时在创建时失败，不采用 first-wins、last-wins 或隐式 union。
- Atom set 在比较前去重并按 order-insensitive 语义规范化；metadata array 的排列顺序不能制造假 collision。
- Static 与 dynamic footprint 都必须包含至少一个非空 atom；空集合不能被用作 handled、opaque 或 isolation sentinel。
- 顶层 `createMerger({ conflicts })` 作为一个匿名 static metadata source，参与相同的 collision rules。
- Dynamic group / resolve hooks 仍可按上述 ordered contract 有意覆盖 static metadata；官方 plugins 不使用这种能力争夺另一个 preset 的 grammar。
- Creation-time collision rejection 只覆盖 plugin 明确声明的 static identities，不能推断任意 dynamic hook 的完整 ownership。多个第三方 dynamic classification hooks 同时处理一个 token 时继续遵守 first-non-null 顺序；官方 plugins 不得依赖这种动态 ownership collision，并用 permutation tests 证明顺序无关。
- Shared CSS declaration atoms 是稳定的跨 plugin contract；private composer atoms 必须使用 plugin / package namespace，不能依赖偶然重名形成冲突。

官方 plugins 必须做到：在没有 grammar ownership collision 的前提下，交换 plugin 顺序不改变输出。第三方 plugin 若使用 ordered dynamic overrides，则 plugin array 顺序是其明确的公开配置，而不是未定义行为。

Plugin protocol failures 使用一致的同步、fail-fast 契约：无效 static metadata 在 `createMerger()` 时失败；`tokens` 返回无效 token list、classification 返回无效 result / atom set、finalizer 返回不存在、已删除或 opaque occurrence identity，或 `resolve` 返回未知 verdict 时，当前 `cn()` 调用立即失败。Hook 自身抛出的 error 原样向调用方传播。任何失败调用都不返回部分结果，也不写入 input cache 或 tagged-template call-site cache。具体 error class、message 和字段由后续 spec 固定，但实现不能静默忽略、修复或部分应用 protocol violation。

```ts
import { createMerger, type Merger } from "@teacss/merge";
import { standardMergePlugin } from "@teacss/preset-standard/merge";

let localMerger: Merger | undefined;

export const cn = ((...inputs: unknown[]) => {
  const merger = (localMerger ??= createMerger({
    plugins: [standardMergePlugin],
  }));
  return merger(...(inputs as Parameters<Merger>));
}) as Merger;
```

Preset-local `cn` 只承诺理解自己的 vocabulary。它不会隐式导入 standard preset、其他 preset 或 app-level 配置；不属于该 preset 的 token 只获得 generic merger 的 fallback behavior。Local merger 和 cache 必须在第一次调用 local `cn` 时 lazy-create；仅导入 `standardMergePlugin` 或 `iconMergePlugin` 不能初始化对应 preset-local merger。

All-in-one `teacss` 是官方组合入口。它直接把多个 preset plugins 交给 `createMerger()`，生成一个统一 `cn`：

```ts
import { createMerger } from "@teacss/merge";
import { iconMergePlugin } from "@teacss/preset-icons/merge";
import { standardMergePlugin } from "@teacss/preset-standard/merge";

export const cn = createMerger({
  plugins: [standardMergePlugin, iconMergePlugin],
});
```

统一入口组合的是 metadata plugins，不是多个已经创建的 `cn`。串联 `standardCn(iconCn(input))` 会提前删除 token、丢失原始顺序，也无法可靠表达 cross-preset footprint，因此不属于支持的组合方式。

因此 `teacss` 为 unified `cn` 至多创建一套 composed merger；导入其 preset plugins 不得顺带创建 standard-local 或 icon-local merger / cache。若调用方之后另外调用某个 preset-local `cn`，该独立 merger 才按需初始化。

Plugin composition 在创建 merger 时完成一次，而不是每次调用 `cn` 时重新合并 metadata。共享 CSS declaration atoms 可以有意形成 cross-preset conflict；只服务于某个 preset 的 composer atoms 必须使用 package namespace。官方 presets 不得以不同 footprint 重复声明同一个 lexical token grammar。

Preset-local 与 composed merger 必须满足直接等价关系：

```ts
presetCn(input) === createMerger({ plugins: [presetMergePlugin] })(input);

cnFromTeacss(input) ===
  createMerger({
    plugins: [standardMergePlugin, iconMergePlugin],
  })(input);
```

该等价关系覆盖普通调用、tagged template、group expansion、cache enabled / disabled、conditions、important 和 sequence-level reset 行为。

### Public surface

不新增 `strict` / `fast` 模式，也不增加 validation option。以下公开入口保持同一合并理念：

- `createMerger()` from `@teacss/merge`。
- 每个 preset `/merge` subpath 提供的 preset-local `cn` 和命名 `MergerPlugin`。
- all-in-one `cn` from `teacss`，由全部默认官方 preset plugins 统一组成。

现有 `Merger` 调用方式、clsx 输入形态、cache option、condition 和 important 语法不因本提案改变；cache 的 immutable / deterministic 前置条件改为明确公开契约。`createStandardMerger` 可以保留为 standard-only convenience / compatibility wrapper，但必须委托给通用 plugin composition，且不再作为 `teacss` 或其他 preset 的组合中心。自定义 plugin 仍可实现自己的 tokens / finalization / group / resolve 行为，但官方文档不再把 value validation 描述为 generic merger 或官方 plugins 的保证。

### Implementation constraints

Merge 实现必须保持简洁、高性能、同步、browser-safe，并且不增加第三方 runtime dependency。

- Core runtime 与所有官方 plugins 保持纯本地计算：input flattening → group expansion → raw token transforms → shared parsed views + stable occurrences → footprint / opaque classification → opaque exact-identity dedupe → drop-only sequence finalization → pair conflict resolution → cache。不读取文件、环境变量、网络、icon loader、generator、theme 或其他外部状态。第三方 plugin 若主动引入外部状态，不再属于官方的纯度与 cache 透明性保证。
- `@teacss/merge` 的发布产物，以及各官方 preset `/merge` subpath 的 reachable runtime graph，不暴露第三方 bare import。需要复用的 TeaCSS parser / group helpers 在构建时 tree-shake 并内联，消费者不需要额外加载 `@teacss/core`。该约束不禁止 preset package 的非-merge generator / loader entries 在 package manifest 中声明自身所需依赖。
- Standard merge 只依赖公开的 `@teacss/merge` runtime boundary 和静态 preset metadata；不引入 CSS parser、validation library、通用 LRU package 或其他第三方 runtime 工具。
- 多 preset metadata 在 `createMerger()` 时复制并预组合一次；plugin array 同时被复制，tokens / classification / finalization / resolve hook function references 在创建时捕获并以 `this: void` 调用。之后调用方修改原始 plugin array、替换 plugin object 上的 hook 或修改 conflicts metadata，均不能改变已创建 merger 的行为。Hook closure 内部状态无法快照，仍受 pure / deterministic 或 `cache: false` 契约约束。Hot `cn` 调用不能重复合并 conflict tables、重新创建 plugins 或构造 preset-local mergers。
- Preset-local `cn` 必须 lazy-create 自身 merger；被 unified `teacss` 仅作为 plugin source 导入时，不分配 local merger、metadata snapshot 或 cache。Unified `cn` 自身至多持有一套 composed merger。
- Static metadata、transform inputs、parsed views、classified occurrences 及其 condition arrays 的公开类型保持 deep readonly。Readonly 是 TypeScript 与 plugin contract，不是 runtime security boundary；hot path 不对每个 array / view 执行 `Object.freeze()` 或 defensive deep clone。通过 cast 修改输入属于 unsupported plugin violation。启用 cache 时，tokens / finalization / group / resolve hooks 必须 pure、deterministic；确实需要 stateful hook closure 的第三方调用方必须显式设置 `cache: false`。
- Cache 继续使用平台原生数据结构，并保持可关闭、有界和结果透明；对满足上述 immutable / deterministic contract 的 merger，cached 与 uncached 输出必须完全一致。Plugin protocol failure 或 hook exception 不得写入任何 cache。
- Core 不为 finalizer 建立 owner graph 或权限系统；official vocabulary scope 由官方 contract tests 保证，第三方 plugins 被视为调用方主动信任的代码。
- 不为可能的未来需求增加新 mode、抽象层或双套 pipeline。每个 value-sensitive branch 都必须对应真实 footprint 差异，并证明它比 prefix fallback 更必要。

性能结论必须来自同一环境、同一 corpus 的前后测量，而不是根据删除代码行数推断。后续 spec 必须记录 baseline commit、Bun 版本、CPU / OS、warm-up、iteration count、轮数、median 和测量噪声阈值。实现验收至少覆盖 module evaluation、`createMerger()` construction / metadata snapshot、preset-local first call、unified first call、cold / cache-disabled、hot / cache-hit、短 class list、较长 class list、多 plugin composition、shape discriminators、sequence resets 和 cached / uncached 结果一致性；另用 8、32、128 token 的 all-overlap adversarial corpus 分离观察 classification、finalization 和 pairwise resolution 的增长与回归。

包体积从 clean production build 测量，分别报告 `@teacss/merge`、`@teacss/preset-standard/merge`、`@teacss/preset-icons/merge` 和 `teacss` 默认入口的 minified raw / gzip size，同时计算默认 runtime reachable graph 的去重 aggregate。新增 icon-local `cn` 造成的单入口变化必须单独记录；最终 aggregate 不得增加，任何单入口增加都必须能直接追溯到已批准的公开 surface，而不是 validators、第三方依赖或重复 runtime。

现有 `scripts/vocab-merge-audit.mjs` 扩展为确定性的 semantic corpus producer：覆盖 generator-valid token 的 equal-footprint、containment / shorthand-longhand 和批准的 sequence cases。相同 corpus 用于比较 preset-local `cn`、显式 plugin composition、unified `teacss` `cn`、official plugin order、cache enabled / disabled 和重复调用；批准的 `all:*` 行为变化必须使用显式 allowlist，而不是更新基线时静默接受全部 diff。Generic `@teacss/merge` contract tests 还必须分别锁定 `precise` 与 `symmetric` overlap 下的 static composition、dynamic classification、opaque、finalization 和 cache equivalence。Test files 继续遵守 direct assertion 规则，生成式遍历留在 audit script。

## Scope

In scope：

- 把 runtime merge 的公开职责收敛为 shape-driven conflict resolution。
- 直接继承 `parseClassToken` 的结构解析边界，把它作为 merge 唯一的 TeaCSS token parser。
- 固定 `tokens` transform 的 readonly、single-raw-token-per-element 输出边界，并禁止 transforms 后再次 whitespace tokenize 或 group-expand。
- 在 raw transforms 后为 distinct raw 建立可复用 readonly parsed views，同时为每次出现保留稳定 occurrence identity；classification、drop-only sequence finalization 与后续 conflict stages 共享同一解析结果。
- 为每个 multi-footprint preset prefix 声明唯一 `defaultFootprint`，并固定 claimed / opaque / unhandled / fallback 的解析顺序。
- 固定 opaque 的专用 classification、terminal、exact-identity duplicate 保留最后一次 occurrence 的语义。
- 从 standard merge runtime 中删除值合法性判断和 invalid-token 隔离行为。
- 保留确定有效 token 声明 footprint 所必需的结构 discriminator。
- 让 invalid、unsupported、unknown 和 empty values 按形态参与 last-wins、important 和 overlap 合并。
- 取消 `all:*` 的跨属性清理；`all:*` 只保留同 prefix merge 行为。
- 官方 icon plugin 只保留 canonical icon grammar classification，不验证 collection、icon 或远程资源是否存在。
- 每个 preset `/merge` 导出自包含的 `MergerPlugin` 与只绑定自身 vocabulary 的 `cn`。
- Preset-local `cn` lazy-create merger，避免 unified composition 导入 plugin 时重复初始化 metadata 和 cache。
- 让 preset plugin 自包含 sequence-level finalization，并在所有 token transforms、shared parse 和 footprint / opaque classification 之后处理 important reset barriers。
- `teacss` 直接组合全部默认官方 preset plugins，提供统一 `cn`，不再以 standard preset factory 作为组合中心。
- 固定 dynamic hook order、static metadata collision、plugin name uniqueness、shared / private atoms 和 local / composed `cn` 等价性契约。
- 固定 hooks 的 `this: void`、同步 fail-fast、cache-atomic failure 与 official-finalizer conformance 契约。
- Static collision 以 `(token kind, lexical key)` 为 identity，并按 order-insensitive atom set 比较。
- 在 `createMerger()` 时快照 readonly static metadata、plugin array 和 hook references，并把 deep-readonly views 与 pure / deterministic hooks 作为启用 cache 的前置条件。
- 保持 merge runtime 同步、browser-safe、无 I/O、无第三方 runtime dependency，并限制实现复杂度。
- 保持 generator、language service 和其他静态工具继续负责 rule matching、值校验与诊断。
- 对齐 `@teacss/merge`、standard merge、all-in-one `cn` 和官方 merge plugins 的文档契约。
- 在后续 spec 中锁定 valid-token merge 结果、invalid-token 新结果、reset / shorthand / composer 边界和 plugin composition 行为。
- 在实现前后记录可复现的 uncached、cached、短 token list、较长 token list、8 / 32 / 128 all-overlap adversarial、multi-plugin 和 sequence-reset benchmark，并比较逐入口与 aggregate runtime 体积。
- 扩展 vocabulary merge audit，用同一 deterministic corpus 验证 local / composed / unified / plugin-order / cache 等价性。
- 用 generic merger contract tests 锁定 `precise` / `symmetric` overlap 在新 plugin pipeline 下的现有语义。

Out of scope：

- 不让 merge 调用 generator，也不把 rule engine、theme resolution 或 CSS parser 引入 runtime merge。
- 不在 merge 中增加 structural-malformed detector、通用 opaque fallback parser 或第二套 TeaCSS lexical parser；preset-owned vocabulary-unclaimed classification 仍被允许。
- 不在 raw transforms 后重新运行 whitespace tokenizer 或 group expansion，也不把 transform protocol validation 扩展成 TeaCSS grammar validation。
- 不允许 sequence finalizer 创建、改写或重排 token，不允许它按 raw string 指定删除目标，也不把它扩展成第二套 transformer pipeline。
- 不为 finalizer 增加 runtime vocabulary owner graph、permission system 或 plugin sandbox；第三方 plugins 是调用方主动信任的代码。
- 不使用 synthetic conflict atom 模拟 opaque，也不把空 atom set 解释成 handled、opaque 或隔离结果。
- 不改变 TeaCSS token 语法、condition 语法、important 语法或 utility vocabulary。
- 不改变 generator 对无效 token 的处理；无效 token 是否生成 CSS 仍由 rule matching 决定。
- 不再尝试最小化 `all:*` 与其他 property family 的组合输出，即使较晚的有效 `all:*` 会在 CSS cascade 中覆盖较早 utility。
- 不让 official icon merge plugin 加载资源、查询 collection registry 或验证 icon existence。
- 不通过串联多个 preset-local `cn` 组合 vocabulary，也不允许一个 preset 读取另一个 preset 的私有 conflict table。
- 不新增第三方 runtime dependency，也不让发布后的 `@teacss/merge` 暴露对内部 Core entry 或 Node builtin 的运行时导入。
- 不在 hot token path 对 parsed views、occurrences 或 hook inputs 执行 runtime deep freeze / defensive deep clone。
- 不增加自动回退机制；获胜 token 无效时，不恢复已被删除的 token。
- 不增加 validity-aware compatibility mode、feature flag 或双套 merge API。
- 不改变 precise / symmetric overlap 语义或承诺新的时间复杂度，也不进行无测量依据的通用算法重写；若 profiler 证明现有内部表示是 dominant cost，可以做输出完全等价的局部数据结构或 hot-path 调整。
- 不要求 custom third-party plugins 删除自己的业务判定；但它们不能依赖 standard merger 继续提供隐式 validity protection。
- 不在提案阶段决定具体函数拆分、表结构、生成脚本或文件布局；这些属于后续 spec 和实现评审。

## Rationale

该方向让职责边界与 [TeaCSS v0 的 architecture boundary](v00-teacss.md#architecture-boundary) 一致：`@teacss/merge` 负责通用 runtime conflict resolution，preset 提供词汇对应的 conflict footprint，core generator 和 preset rules 负责解析、匹配、规范化与生成。Merge 不应成为第二个不完整的 rule engine。

同理，`parseClassToken` 保持结构解析的单一事实来源。Merge 直接消费其 lenient 结果，避免 Core parser 与 merger-specific parser 在 bracket、condition、important 或 structural-malformed input 上产生漂移，也避免在 hot path 重复扫描同一个 token。Preset grammar classification 只回答 vocabulary footprint，不重新定义 TeaCSS token 的 lexical boundary。

Raw transform protocol 只验证 list boundary，不重新解释 class syntax：每个数组元素已经是 tokenization 的最终单位，hook 若需要产生多个 token 就返回多个元素。这样 transform composition 保持线性、可预测，也不会因为某个 plugin 返回含空格或 group syntax 的 string 而偷偷引入第二轮 lexical pipeline。

固定的 shape resolution order 让“不验证 value”在 multi-footprint prefix 上仍然可预测。每个 prefix 先拥有一个静态默认 footprint，只有可证明会改变声明 surface 的 discriminator 才能覆盖；因此 unknown value 不会在 broad、narrow 和 opaque 之间随实现细节漂移。

它也延续 [TeaCSS v0 的 predictability-first 原则](v00-teacss.md#first-principle)。`cn("p:4", "p:anything")` 始终遵守同一个 last-wins 规则，比“后值恰好被当前 merger 识别为非法时保留两个 token”更容易由人和模型预测。这里的 predictability 是 merge 自身输出的可预测性；CSS 是否有效由 generator 的独立契约回答。

`all:*` 的保守边界应用同一优先级：`cn("d:block", "all:unset")` 保留两个 token，虽然前者在最终 cascade 中可能冗余，但调用者无需记忆哪些 standard utilities 有 exact static proof、哪些依赖 theme、哪些维护 composer state，以及 `all` 不重置哪些 CSS exceptions。这个输出更长，却比跨属性删除更稳定；TeaCSS 在这里选择 predictability over brevity。

Icon grammar classification 也遵守 package boundary：plugin 只判断一个 token 是否具有 canonical icon 形态，从而确定它是否属于共享 icon footprint；资源能否由 loader、collection 或远程来源解析不属于 runtime conflict resolution。这样既保留 icon token 的稳定合并，又避免把资源发现和网络状态带入 `cn`。

Preset-owned merge modules 让 [TeaCSS v0 的 preset ownership](v00-teacss.md#architecture-boundary) 延伸到 runtime merge：词汇由谁定义，谁就提供对应 plugin 和 local `cn`。`teacss` 只负责组合公开 plugins，不需要了解 standard 的私有 conflict table，也不会让某个 preset 成为其他 preset 的隐式基类。未来增加或移除官方 preset 时，统一入口只调整 plugin 列表。

Ordered dynamic hooks 保留现有扩展能力，static collision rejection 则防止已声明 metadata 的组合结果默默依赖 package 安装或 plugin 排列。无法静态推断的 third-party dynamic ownership 继续明确依赖 first-non-null 顺序；官方 plugins 则禁止这种 ownership collision，并以 permutation tests 证明顺序无关。独立的 sequence-finalization phase 只服务于已存在且无法由 pair containment 表达的 reset barriers，使 standard plugin 可以自包含，而无需恢复 standard-specific composition wrapper。

在 merger 创建时快照 metadata、plugin array 和 hook references，并要求 cached hooks pure / deterministic，是 cache 结果透明的必要条件。它把一次性 composition 成本放在冷启动边界，也避免创建后替换 hook 或修改 metadata 让 cached 与 uncached 输出分叉；hook closure 内部状态则继续由调用方通过 purity 或关闭 cache 管理。

Hooks 使用 `this: void`，protocol violations 同步失败且不污染 cache，使 plugin behavior 不依赖 incidental method binding、静默修复或部分执行。相应地，readonly 只作为类型与信任契约；不在 hot path 深冻结对象，也不为 finalizer 维护 owner graph，在可预测失败与 runtime 成本之间保持小而明确的边界。

Final transforms 之后只为 distinct raw 建立一次 parsed views，并用独立 occurrence identities 保留每次出现的位置语义；footprint / opaque classification 先完成，opaque exact duplicates 再保留最后一次 occurrence，随后 drop-only finalizers 和 pair resolution 复用已分类结果。这既避免 sequence semantics 重新扫描 token，也让 opaque 的 terminal contract 能由 Core 保证。Preset-local `cn` 延迟初始化则保证 unified entry 导入 plugins 时不会顺带复制 metadata 或创建未使用的 caches；composition 成本只由实际被调用的 merger 承担。

当前 [knowledge index](../knowledge/index.md) 与 [memory index](../memory/index.md) 均没有主题条目，因此本提案没有需要继承或推翻的额外长期决定。现有依据是 v0 已记录的第一原则、package boundary，以及当前 package README 和测试所体现的 de facto merge 行为。本提案明确承认它会替换 validity-aware 的那部分公开行为。

预期收益包括：

- **更小的认知模型**：调用者只需要理解 token shape、conflict footprint、condition、important 和顺序。
- **更清晰的 pipeline**：group expansion → raw token transforms → shared parse + stable occurrences → footprint / opaque classification → opaque exact dedupe → drop-only sequence finalization → pair conflict resolution；value validation 留在 rule matching / generation。
- **更低的维护成本**：新增 CSS 值、theme key 或 arbitrary grammar 时，不再默认要求同步复制到 merge validators。
- **更低的 runtime 成本与包体积**：standard merger 不再为每个 token 执行大批枚举、正则和 CSS value 检查。实际提升幅度仍需 benchmark 验证，不能只凭代码量推断。
- **更小的依赖与故障面**：发布产物继续自包含所需的纯 parser / group helper，不把 CSS parser、loader、validation package 或 Node runtime 带给浏览器消费者。
- **更好的扩展兼容性**：未来 CSS 值和自定义 theme key 不会因为 merge 的旧 allowlist 而获得不同的覆盖行为。

相较之下，以下方案不采用：

- **维持 validity-aware merge**：能保护较早的有效 token，但要求 merger 持续复制 generator 的值知识，并保留当前复杂度和漂移风险。
- **同时提供 strict / fast 两种模式**：保留兼容性，但会产生两套可观察语义、额外配置选择和双倍测试面，不符合 TeaCSS 的 one-model 倾向。
- **merge 前调用 generator 验证**：结果最接近实际生成，但会把 runtime merger 与 preset、theme、配置和 rule engine 耦合，破坏当前独立、同步、轻量的包边界。
- **完全 prefix-only 合并**：实现最短，但无法准确描述有效 shorthand、axis、reset 和 composer token 的 footprint，会为了速度牺牲正确性。
- **让任意 `all:*` 按 universal reset footprint 删除其他 utilities**：形式上不需要验证 value，但 `all:invalid` 或 `all:` 会一次删除大量有效 token，风险远高于同 family last-wins，因此不采用。

## Compatibility and migration

这是 pre-1.0 阶段可接受但需要明确发布说明的行为变更。主要受影响的是依赖以下容错模式的调用者：把一个确定有效的默认 token 放在前面，再允许一个可能无效的动态 token 放在后面，并期待 merger 自动保留默认值。

```ts
cn("p:4", userProvidedPadding);
```

新契约下，如果 `userProvidedPadding` 是形态相同但值无效的 `p:*`，它仍会覆盖 `p:4`。需要有效 fallback 的调用方应在进入 `cn` 前校验或约束动态输入，而不是依赖 merger 推断合法性。

`all:*` 的迁移方向相反地更保守：此前可以被 literal CSS-wide `all:*` 证明覆盖的 exact static token 将不再被删除。例如 `cn("d:block", "all:unset")` 从 `all:unset` 变为 `d:block all:unset`。这增加输出长度，但不改变 token 顺序或最终 cascade 意图。

官方 icon plugin 的 canonical / vocabulary-unclaimed 边界保持现有方向：lexically canonical 但实际不存在的 collection 或 icon 仍参与合并；non-canonical icon-like strings 继续作为 opaque token 保留。此次提案不把 icon existence 引入 runtime merge。

Opaque token 不与 canonical 或 generic same-prefix token 合并；不同 raw opaque tokens 继续全部保留。完整 raw 完全相同的 duplicate 折叠时保留最后一次 occurrence，这与现有 last-wins 位置语义和 icon plugin 以 raw identity 隔离 non-canonical tokens 的方向一致。

Preset package surface 将趋于一致：`@teacss/preset-standard/merge` 继续提供 standard-local `cn` 并导出完整 `standardMergePlugin`；`@teacss/preset-icons/merge` 增加 icon-local `cn`，同时保留 `iconMergePlugin`。`teacss` 的统一 `cn` 从 standard-specific factory composition 迁移到 direct plugin composition，预期对 generator-valid standard / icon 输入保持相同合并结果。

现有 ordered hook 理念继续保留：tokens transforms 仍按数组顺序执行，classification group 与 pair resolve 各自由第一个非 `null` 结果获胜。新增 sequence-finalization phase 在 transforms、统一 parse 和 classification 之后按数组顺序运行，后一个 finalizer 看到前一个的 survivors；这让 `createStandardMerger({ plugins })` 在不使用隐藏 wrapper 的前提下执行 drop-only standard barrier cleanup。

`tokens` hook 输入类型收窄为 readonly token list，依赖原地修改 input array 的 plugin 必须改为返回新的 array；含 whitespace、空元素或非字符串元素不再被容忍或静默规范化。需要把一个 token 展开为多个 token 的 plugin 直接返回多个元素；无 whitespace 的 group-like element 保持单个 raw token，不会触发 transform 后 group expansion。

Hooks 明确改为 `this: void`。依赖当前 incidental `this === plugin` method binding 的调用方必须把 immutable state 放进 closure；merger 不提供 legacy binding。Invalid dynamic result 由过去的未定义或偶然行为收敛为同步 protocol error，并保证失败调用不污染 cache。

Static metadata、plugin array 和 hook references 改为 creation-time snapshot。依赖创建 merger 后继续修改 `conflicts`、plugin metadata 或替换 plugin hook 的调用方必须改为创建新的 merger；重复 plugin name、空 atom set / atom string，或相同 `(token kind, lexical key)` identity 的不同 static footprints 将在创建时失败。Stateful third-party hook closure 若需要每次调用观察外部状态，必须显式关闭 cache。

Core 不把 plugin 当作权限隔离单元。Third-party finalizer 仍然是受信任的 ordered extension，可以删除任意 surviving non-opaque occurrence；“只处理自己 vocabulary”只作为 official plugin 的发布门槛。需要不受信任 plugin sandbox 的调用方不在本提案支持范围内。

`overlap: "precise" | "symmetric"` 的既有 pair semantics 不变。新的 classification、opaque dedupe 和 finalization stages 位于 pair resolution 之前，但不能让 generic merger 在任一 overlap mode 下产生未经批准的行为漂移。

Preset-local `cn` 改为明确的 lazy initialization contract。仅导入 plugin 不再触发 local merger construction；依赖 import-time local initialization side effect 的调用方不受支持。`teacss` unified entry 只初始化自身 composed merger，不初始化两个 preset-local caches。

迁移不增加兼容 alias 或 legacy option。实现变更需要同步更新：

- standard conflict tests 中所有“invalid token 不应删除 valid token”的旧断言。
- custom plugin tests 中 readonly single-raw-token transform boundary、`this: void`、sync protocol failure、cache atomicity、dynamic hook order、classification-before-finalization、occurrence-id deletion、static collision、metadata / plugin / hook-reference snapshot 和 stateful cache opt-out 的契约。
- opaque 专用 classification、exact-identity last-occurrence、lazy local merger construction 和 merge-subpath reachable dependency graph 的测试。
- generic merger 在 `precise` / `symmetric` overlap 下的 static / dynamic / opaque / finalizer / cache regression tests。
- 扩展后的 vocabulary merge audit 及批准行为变化 allowlist。
- `@teacss/merge`、`@teacss/preset-standard`、`teacss` 和官方 preset plugin 的 README / 使用说明。
- agent-facing TeaCSS merge 指引中对职责和 invalid-token 行为的描述。
- 发布说明中的 breaking behavior、示例与调用方迁移建议。

## Risks and safeguards

### Invalid winners can erase working styles

这是有意接受的主要风险。文档、类型示例和后续 spec 必须直接展示 `p:invalid` 获胜的结果，不能把它隐藏成实现细节。需要输入保护的产品应在业务边界、language service 或 generation diagnostics 中完成验证。

### Structural discrimination can become validation again

每个 value-sensitive branch 都必须说明它改变了哪个 conflict atom 或 footprint。若它只能回答“generator 会不会接受这个值”，则不得保留在 merge。每个 multi-footprint prefix 还必须有明确 default，防止 discriminator 未命中时重新滑向 validity-aware opaque。代码评审和测试应围绕 footprint 证明，而不是围绕 CSS grammar 完整性。

### Over-broad footprints can remove independent valid tokens

保留 representative direct tests，覆盖 shorthand / longhand、logical / physical axis、transition、transform、filter、shadow、gradient、condition 和 important。`all:*` 单独锁定同 prefix merge，并证明它不再跨属性删除其他 utility。重点证明 generator-valid token 的现有正确合并语义没有因删除 validators 而退化。

### Sequence finalization can over-delete

Reset-barrier cleanup 会观察多个 token，风险高于单 pair resolution。Core 先完成 footprint / opaque classification，再让 finalizer 消费 readonly classified occurrences；Core 只接受通过稳定 occurrence identity 删除当前 surviving、non-opaque token，不能按 raw string 删除，也不能触及不存在、已删除或 opaque occurrence。Official finalizers 进一步只能处理自己拥有且已声明的 raw replacement / reset shapes，必须尊重 condition、important 和前序 finalizer 已删除的 occurrence，并用 barrier 前后顺序、duplicate-raw 和 cross-preset direct tests 证明不会删除错误位置、另一个 preset vocabulary 或独立 composer state。第三方 finalizer 不受 vocabulary owner enforcement，属于调用方主动信任的 ordered extension。

### Token transforms can reopen lexical ambiguity

Transform 若返回空元素或含 whitespace 的复合字符串，可能诱使实现再次 tokenize；返回 group-like string 也可能诱使实现再次 expand，从而破坏单一 parser boundary。Core 只接受 readonly single-raw-token-per-element output；需要一对多改写时由 hook 返回多个元素。无 whitespace 的 group-like string 不额外报错，但只能作为 raw token 进入 `parseClassToken`。Contract tests 必须证明 transform 后不会再次 whitespace split / group-expand，invalid list 会同步失败且不会进入 parse、finalization 或 cache。

### Performance gains may be smaller than expected

cache 命中、输入长度和通用 merge 的 pairwise comparison 都会影响结果，metadata snapshot 还可能把成本转移到 construction / first call。实现前先在固定环境记录 module evaluation、construction、first call 和 steady-state 基线，再用多轮 median 对比实现结果；8、32、128 token 的 all-overlap adversarial corpus 单独暴露 classification、finalization 和 O(n²) pairwise path 的增长。Cold / cache-disabled throughput 应有超出测量噪声的提升，hot / cache-hit throughput 不得回归超过 5%，默认 runtime reachable graph 的 aggregate raw / gzip size 不得增加，cached / uncached 必须保持 0 mismatch。若 validators 不是 dominant cost，可以根据 profiler 对内部表示做局部、等价的 hot-path 调整；若仍无可测 cold improvement，则实现不满足本提案，需要回到评审，而不是继续添加推测性优化。

### Plugin behavior can diverge

官方 plugins 应采用相同的 shape-driven 契约。每个 plugin 只能声明自己拥有的 lexical grammar；共享 CSS atoms 用于有意的 cross-preset conflict，私有 composer atoms 必须 namespace。Creation-time name / static collision checks 防止已声明 metadata 静默覆盖，但不能声称检测任意 dynamic ownership collision；第三方 dynamic hooks 继续明确使用 first-non-null 顺序。Official composition 不得依赖这种 collision，并必须通过 plugin-order permutation tests。第三方 plugin 文档需要说明它是否加入额外 ordered semantics；standard merger 不再为其提供隐式 value validation。

### Plugin failures can become inconsistent

Static 与 dynamic protocol violations 若有的抛错、有的被忽略、有的留下部分结果，会让 cache 和组合顺序不可预测。所有 boundary failures 使用同步 fail-fast；hook exception 原样传播，Core-generated protocol error 的具体类型与 message 由 spec 锁定。失败路径不提交 output 或 cache entry。Hot path 只验证 public hook 返回边界，不增加 CSS value validation、owner tracking 或 deep freeze。

### Cache can hide external mutation

Creation-time metadata、plugin array 和 hook-reference snapshot 防止调用方后续修改 static tables 或替换 plugin hooks 造成缓存陈旧。Readonly parsed views、classified occurrences 和 condition arrays 在正常 TypeScript 调用中禁止 mutation，但不提供 runtime freeze；通过 cast 修改输入属于 plugin contract violation。官方 hooks 必须 pure / deterministic；测试需要证明 cache enabled、cache disabled 和重复调用完全一致，也要证明异常调用不写 cache。第三方 stateful hook closure 若未关闭 cache，其动态结果不属于 merger 的透明性保证，文档和类型说明必须明确这一点。

## Success criteria

后续 spec 和实现至少满足以下方向性验收：

1. Merge 对进入 token pipeline 的所有非空原始字符串直接使用 `parseClassToken` 的结果；structural-malformed / unbalanced 输入不触发第二套 parser、额外拒绝或 merger-specific opaque fallback。
2. Raw transforms 完成后，每个 distinct final raw 在一次 run 中至多建立一次 readonly parsed view；每次出现仍有独立、稳定的 occurrence identity 和原始 ordinal，duplicate raw 不会在决策前丢失位置身份。
3. Pipeline 固定为 shared parse / occurrences → footprint / opaque classification → opaque exact-identity dedupe → drop-only sequence finalization → pair resolution；finalization 后不 reparse 或 reclassify。
4. 每个 multi-footprint preset prefix 都有唯一 `defaultFootprint`，claimed / opaque / unhandled / discriminator / generic fallback 顺序由 contract tests 锁定。
5. `cn("p:4", "p:invalid")` 稳定返回 `p:invalid`，empty value 和 unsupported enum 也按形态合并。
6. `transition:foo`、`transition:` 和其他 discriminator 未命中的 standard values 使用 prefix default，而不是 validity-aware opaque。
7. `all:*` 只与相同 condition 下的其他 `all:*` 合并，不删除其他 prefix 的 token，也不被其他 prefix 删除。
8. Lexically canonical 的 `icon:*` 共享 icon footprint，即使资源不存在；non-canonical / vocabulary-unclaimed `icon:*` 保持 opaque，官方 plugin 不执行资源验证。
9. Opaque classification 是 terminal，并使用与 conflict atoms 分离的专用 result；`null` 只表示 unhandled，空 atom set / string 与 raw-derived synthetic opaque atom 均被拒绝。
10. 不同 raw opaque tokens 全部保留；完整 raw identity 相同的 duplicates 只保留最后一次 occurrence，并用夹有其他 token 的 direct assertion 锁定 survivor 位置。
11. Filter / backdrop raw replacement 与 shadow CSS-wide reset 的 sequence-level behavior 在 valid / invalid value、important、condition 和 barrier 前后顺序上都有 direct assertions。
12. Sequence finalizers 只通过 occurrence identity 删除当前 surviving、non-opaque token；按 plugin 顺序运行，后一个看到前一个的 survivors，standard reset cleanup 不依赖 hidden wrapper，也不触发 reparse / reclassification。
13. 每个官方 preset `/merge` 都导出自包含 `MergerPlugin` 和 preset-local `cn`；local `cn` 只绑定自身 plugin。
14. Preset-local `cn` lazy-create merger；仅导入 plugin 或 unified `teacss` 不创建 preset-local metadata snapshot / cache。
15. 每个 preset-local `cn` 与 `createMerger({ plugins: [presetMergePlugin] })` 在 cache enabled / disabled 和完整 corpus 上保持 0 mismatch。
16. `teacss` 的统一 `cn` 由 `createMerger({ plugins: [...] })` 直接组合默认官方 plugins，不串联 local `cn`，不经由 standard-specific factory，至多创建一套 unified merger，并与同 plugin list 的显式 merger 保持 0 mismatch。
17. `tokens` transform 接收 readonly token list，只返回 single-raw-token-per-element 的 readonly list；一对多 rewrite 使用多个元素，empty / non-string / whitespace-containing 元素同步失败，transforms 后不再次 whitespace split 或 group-expand，无 whitespace 的 group-like string 只作为 raw token 解析。
18. Tokens transforms、shared parse、classification group、sequence finalizers 和 pair resolve 的 ordered semantics 保持公开稳定；classification 与 resolve 各自由第一个非 `null` 结果获胜，现有 tokens / group / resolve precedence 不被静默改变。
19. Plugin name 重复、空 static atom、空 static atom set，或相同 `(token kind, lexical key)` identity 的不同 static atom set 在 merger 创建时失败；atom set 按去重、order-insensitive 语义比较，相同 set 去重，顶层 `conflicts` 参与同一 contract。
20. Creation-time collision rejection 明确只覆盖 declared static identities；第三方 dynamic ownership collision 继续按 first-non-null 顺序解析，Core 不建立 finalizer owner graph，官方 plugins 通过 cross-preset 与 permutation tests 保持 vocabulary scope 和 0 mismatch。
21. Shared atoms 使用稳定公共命名，private atoms namespace；官方 plugin order permutation 不改变输出。
22. Plugin static metadata、plugin array 和 hook references 在 merger 创建时复制 / 捕获一次，所有 hook 以 `this: void` 调用；之后修改原对象、原数组或替换 hook 不改变既有 merger，依赖 incidental method receiver 的 plugin 迁移到 closure。
23. Invalid dynamic transform / classification / finalization / resolve result 同步 fail-fast，hook error 原样传播；失败调用不返回部分结果，也不写入 input 或 tagged-template cache。
24. Transform inputs、parsed views、classified occurrences 和 condition arrays 的公开类型 deep readonly，但 hot path 不执行 runtime deep freeze / defensive clone；official hooks pure / deterministic，cached / uncached 与重复调用保持 0 mismatch，stateful third-party hook closure 使用 `cache: false`。
25. Standard runtime merger 不再包含用于保护 invalid token 的 value legality allowlist、range、unit、color、CSS function 或 theme-value validation。
26. 所有保留的 value-sensitive logic 都能对应到明确的 conflict footprint 差异。
27. Generator-valid token 的 same-prefix、overlap、shorthand / longhand、sequence reset、condition 和 important 合并继续正确，`all:*` 的已批准变化除外；generic merger 的 static / dynamic / opaque / finalizer / cache behavior 在 `precise` 与 `symmetric` 下均有回归覆盖。
28. 扩展的 vocabulary merge audit 生成 deterministic semantic corpus，并在 local / explicit composition / unified / plugin-order / cache-on-off 之间保持 0 mismatch；批准变化使用显式 allowlist。
29. `@teacss/merge`、各 preset-local `cn`、all-in-one `cn` 与官方 merge plugins 对该契约的说明一致。
30. Merge runtime 与官方 preset `/merge` reachable graphs 保持同步、browser-safe、无 I/O、无第三方 bare runtime import，也不产生对内部 Core entry 或 Node builtin 的发布时导入；非-merge package entries 的依赖不受此条限制。
31. 不新增 validity mode、双套 parser / transformer pipeline、generator coupling、runtime owner graph、plugin sandbox、hot-path deep freeze 或与真实 footprint / sequence semantics 无关的抽象。
32. 固定环境报告 module evaluation、merger construction / snapshot、preset-local first call、unified first call 和 steady-state；多轮 median benchmark 证明 cold / cache-disabled throughput 有超出记录噪声阈值的提升，hot / cache-hit throughput 回归不超过 5%，并报告 8 / 32 / 128 all-overlap adversarial path 的增长。
33. Clean build 分别报告四个 runtime entries 的 minified raw / gzip，并证明默认 runtime reachable graph 的去重 aggregate size 不增加；单入口增加必须只来自已批准 surface。
34. `bun run verify` 和 packaging gate 通过，相关文档链接和 proposal / spec 索引保持同步。

## Open questions

当前没有未解决的方向性问题。Classification-before-finalization、parsed-view / occurrence identity 分离、opaque 保留最后 occurrence、ordered drop-only finalizers、专用 opaque result、readonly single-raw-token transform boundary、`this: void` hooks、sync fail-fast / cache atomicity、official-only vocabulary conformance、no runtime owner graph / deep freeze、creation-time hook snapshot、overlap regression 和 adversarial benchmark 已在本提案中确定。具体 default-footprint 表、sequence 行为矩阵、hook API 字段名、opaque marker 表示、occurrence-id 表示、lazy wrapper 形式、protocol error class / message、audit corpus artifact 和性能基线由后续 spec 锁定，但不得改变本提案已经确定的 parse reuse、classification / finalization 顺序、fallback、opaque identity、plugin protocol、lazy composition、purity 和验收边界。
