# 知识库(Knowledge)

这里收录希望 AI 在动手前先读的项目知识:背景、架构、领域上下文与设计理由。

## 约定

- 每个主题一个聚焦的 Markdown 文件。
- 文件名用小写 kebab-case(如 `language-architecture.md`)。
- 源头材料、项目背景、架构笔记、领域上下文、设计理由都放这里。
- 项目初始化时先读本目录,把稳定的决策、偏好与可复用规则提炼进 `docs/memory/`。
- 增删文件时同步更新本索引。

## 索引

- [语言架构](language-architecture.md):TeaCSS 的机制/词汇分层、token 管线、包边界与语法方向。
- [当前实现面](current-implementation.md):v0 当前实现的包入口、CSS 入口配置、主题、复用层、Storybook、编辑器与验证方式。
- [词汇表](vocabulary.md):`presetStandard` 工具词汇的详细参考。
- [方向码词典](direction-codes.md):集中记录 physical side、logical axis、logical edge 的短码边界,包括 `t/r/b/l`、`x/y` 和候选 `s/e/u/d` 约定。
- [x/y 轴向别名与家族局部语义](axis-alias-discussion.md):方向缩写重新讨论草案,尚未定稿或切分成 specs。
- [渐变体系现状](gradient-refactor-discussion.md):简要记录当前 background、border shared gradient assembly 的公共语法、覆盖关系与输出边界；尚未确认新方案。
- [Gradient component targeting 讨论](gradient-component-targeting-discussion.md):讨论保留可供 background 与 border 复用的全局 `g-*`,并将 surface override 从 `/bg`、`/border` 改为 `bg-g-*`、`border-g-*` prefix。
- [渐变 stop 显式字段语法](gradient-stop-explicit-fields.md):记录 `g-<index>-color:*`、`g-<index>-at:*` 与 `g-<index>:none` 的已实现语法、理由与迁移边界。
- [Mask gradient 重构讨论](mask-gradient-refactor-discussion.md):讨论 `mask-gradient:<type>` + `mask-g-*` 独立命名、完整现有能力覆盖、indexed stops 与 multi-layer mask compositor。
- [Tailwind → TeaCSS](tailwind-to-teacss.md):Tailwind v4 工具类到 TeaCSS 写法的逐族对照。
