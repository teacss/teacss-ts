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
- [渐变体系现状](gradient-refactor-discussion.md):集中记录当前 `bg-g:*` / `border-g:*` / `mask-g:*` 类型入口、共享与三种表面覆盖层、indexed stops、source ownership、Storybook 与明确边界。
- [Mask 多层渐变讨论](mask-gradient-refactor-discussion.md):只记录尚未实施的 `mask-g-linear` / `mask-g-radial` / `mask-g-conic` 多层方向与待定问题。
- [Tailwind → TeaCSS](tailwind-to-teacss.md):Tailwind v4 工具类到 TeaCSS 写法的逐族对照。
