---
status: draft
priority: P1
---

# Document and element reset profiles

## Problem

TeaCSS 当前的 reset 页面只提供 `all:*`，用于通过 CSS `all` 属性重设当前元素的几乎全部属性。它适合显式的 cascade-wide 操作，但对于“保留元素语义，只中和浏览器默认展示样式”过于宽泛。

标题和列表等原生元素经常需要重复编写一组固定 utility，才能去掉 UA stylesheet 带来的字号、字重、外边距、缩进或 marker。直接使用 `all:unset` 会同时影响许多无关属性，也无法表达作者想保留 `<h5>`、`<li>` 等语义结构的意图。

这里实际存在两个不同作用域：

1. 在 `<html>` 上显式启用一套文档级 browser reset，让整个页面采用同一 baseline。
2. 在一个具体的原生元素上，只中和该元素对应的 UA 展示样式。

两者不能共用一个会根据 DOM 位置改变含义的 token。若 `reset:h5` 放在 `<html>` 上表示“选择所有后代 `<h5>`”，放在 `<h5>` 上又表示“当前元素”，则 class 的输出将依赖作者把它挂在哪个节点，无法只凭 token 推断作用范围。

## Proposed direction

认可同时增加两个明确入口：

- `reset:document`：文档级 reset profile，预期只放在 `<html>` 上。
- `reset:<html-tag>`：当前目标的 element reset profile。

```html
<html class="reset:document">
  <!-- the document uses TeaCSS's reset baseline -->
</html>

<h5 class="reset:h5">Section title</h5>
<li class="reset:li">List item</li>
```

两个入口始终保持固定语义，不检查实际 DOM tag，也不根据挂载位置切换行为：

- `reset:document` 为带 class 的文档根及其后代启用一套有明确 selector / declaration footprint 的低优先级 baseline。它不是无条件 preflight；没有该 class 的页面不受影响。
- `reset:h5` 只把 heading profile 的声明应用到当前 CSS 目标。它不会因为 class 恰好写在 `<html>` 上，就自动选择所有 `<h5>` 后代。
- `reset:li` 不会修改父级 `<ul>` / `<ol>` 的 margin 或 padding。
- 普通 TeaCSS utility 必须能够可靠覆盖 `reset:document` 的 baseline；spec 需要锁定 layer、specificity 和生成顺序，而不能依赖碰巧的规则注册顺序。
- 条件、important 和目标选择器仍沿用现有 `@` / `!` 机制；`reset:` 自身不新增解析规则。
- 这里的 reset 表示“中和对应范围内的 UA 展示差异，回到 TeaCSS 的低意见 baseline”，不是“恢复浏览器默认样式”。恢复 cascade / UA 结果继续使用 `all:revert` 或 `all:revert-layer`。
- element profile 必须来自明确白名单。未知值不生成 CSS；不接受 `reset:[…]`、`reset:$value` 或用户自定义 tag recipe。

如果作者不需要完整的 document baseline，只想在一个祖先上批量重设某类后代，应直接组合现有 TeaCSS target selector，而不是让 element profile 隐式改变范围：

```html
<html class="reset:h5@_h5 reset:li@_li">
  <!-- only descendant h5 and li targets receive their matching profiles -->
</html>
```

`reset:h5@_h5` 仍是同一个当前-target profile；`@_h5` 显式把 target 改成后代 `<h5>`。因此 local、selective descendant 和 whole-document 三种需求都有可读且不重叠的表达。

第一阶段建议提供 `reset:document`，并只开放最常见、风险较低的 element profiles：

- `reset:h1` … `reset:h6`
- `reset:ul`
- `reset:ol`
- `reset:li`

`reset:document` 不是简单的 `all:unset`，也不应无差别清空所有原生控件。它是一份独立、版本化的文档 baseline；每个 selector、声明、安全性例外和与 element profile 的共享关系，都在提案接受后的 spec 中锁定。至少必须保留 keyboard focus、`hidden` 行为、表单可操作性和媒体固有比例等浏览器能力。

标题 profile 只中和 UA heading 的排版差异，同时保留 block 语义；列表容器 profile 负责容器自身的 margin、padding 和 marker baseline；`reset:li` 只处理中和当前 list item 的 marker 展示。每个 profile 的精确声明和属性 footprint 同样在 spec 中锁定。

这些 profile 是多属性 whole-state recipes，因此必须进入标准 `cn` 的 conflict metadata。方向上应保持现有 precise-overlap 语义：较晚的 focused utility 可以覆盖 profile 的一个属性而保留 profile 的其余效果；较晚的 reset profile 可以覆盖它完整 footprint 内的早期 focused utilities。

## Scope

In scope：

- 提供一个显式、class-scoped 的 `reset:document` 文档 baseline。
- 为当前元素提供 tag-named、局部、可组合的 reset profiles。
- 允许使用现有 target selector 显式批量作用于后代，例如 `reset:h5@_h5`。
- 第一阶段覆盖 heading 与 list 的常见 UA 样式中和需求。
- 在同一个 Storybook `bases/reset` 页面明确区分 `all:*` 和 `reset:*`。
- 为 document 与 element profiles 记录完整 selector、声明、浏览器可观察结果和 `cn` 冲突 footprint。
- 保持规则、generated vocabulary、Storybook、知识库和外部 TeaCSS skill 同步。

Out of scope：

- 不增加无条件 reset / normalize preflight，不改变没有 `reset:document` class 的页面。
- 不移除或改名现有 `all:*`。
- 不让 `reset:<tag>` 根据它挂在 `<html>` 或匹配元素上而隐式切换为 descendant selector。
- 不支持任意 HTML tag、custom element、bracket value、CSS variable 或用户配置 recipe。
- 第一阶段不覆盖 `button`、`input`、`select`、`textarea`、`fieldset` 等表单控件；这些元素牵涉原生 appearance、可访问性和平台行为，需要单独提案。
- 第一阶段不提供 `reset:heading`、`reset:list`、`unstyled:*` 等平行别名，避免用户在 tag profile 与 family profile 之间重复选择。

## Rationale

该方向接受两个受控的 aggregate recipe 例外，但让 scope 体现在 token 中：`reset:document` 是文档 baseline，`reset:h5` 是当前目标的 heading profile。看到 `<h5>` 时选择 `reset:h5`，比记忆一组 margin / font utilities 或再选择一个抽象 family 名更容易预测；看到 `<html>` 上的 `reset:document`，也能直接判断它影响整份文档。

同时，封闭白名单避免 `reset:` 退化成无法推断输出的 recipe 容器。每个值必须拥有稳定、完整、公开的声明 footprint，并接入 merge metadata；这延续了 [TeaCSS v0 的 predictability-first 与 shorthand boundary](v00-teacss.md#vocabulary-shorthand-boundary)。实现仍属于 `preset-standard` 词汇，不改变 [Core / preset 的语言架构边界](../knowledge/language-architecture.md#核心思想)。

相较之下：

- `all:unset` 影响面过大，无法表达“保留语义结构、只中和 UA 展示”的意图。
- 每次手写 focused utilities 最透明，但会重复同一稳定配方，并增加 LLM 漏写某一属性的概率。
- 无条件 preflight 会改变所有页面；`reset:document` 则由每份文档显式 opt in。
- 让同一个 `reset:h5` 同时表示 current target 与 descendant query 虽然可以生成 CSS，但会让语义依赖 class 的挂载节点。现有 `@_h5` 已能显式表达后者。
- `reset:heading` 等 family 名更少，但会和 tag profile 形成两套选择；第一阶段只保留 `<tag>` → `reset:<tag>` 的直接映射。

## Open questions

1. 文档级 token 是否采用 `reset:document`？建议采用；它比 `reset:html` 更能说明“影响整份文档”，也不会和 tag-named local profile 规则混淆。
2. `reset:document` 的 baseline 边界是什么？建议采用保守的 modern reset，明确排除 focus removal 和控件 appearance 清空；精确 selector / declaration 表在 spec 阶段单独审查。
3. 标题 baseline 是否采用最小 footprint（只处理中和 UA margin、font-size、font-weight），还是使用更宽的 `font: inherit`？建议采用最小 footprint，避免无意重设 font feature、line height 等已继承设计。
4. `reset:ul` / `reset:ol` 是否完整处理中和 marker、margin 和 padding，而 `reset:li` 只处理当前 item marker？建议保持这个本地边界，不让 child profile 修改 parent layout。
5. 第一阶段是否只接受 `h1`…`h6`、`ul`、`ol`、`li`，还是同时加入 `p` / `blockquote`？建议先用前述九个值验证模型，再按真实重复需求扩展。
6. Language service 对未知 `reset:*` 是否只沿用 unknown-token 诊断，还是提供“profile 不在白名单”的专门提示？
7. `all:*`、`reset:document` 与 element profiles 同时出现时，需要哪些 cross-family merge 规则？spec 必须给出顺序、condition 和 important 的完整行为。
