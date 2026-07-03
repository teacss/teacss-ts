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
- [Rule 分组结构](rule-groups.md):`presetStandard` rules、Storybook 画廊和词汇文档的目标 flat group taxonomy。
- [使用指南](usage.md):已实现语法的实用上手指南。
- [词汇表](vocabulary.md):`presetStandard` 工具词汇的详细参考。
- [W3C Property 覆盖](w3c-property-coverage.md):W3C property 总表按 W3C spec/module 分组;用 `✓` 标记 TeaCSS 已提供项,`待提供` 标记建议提供项,`×` 标记建议不提供项,当前无空白待决策项,并在备注列记录已提供名、保留/复核建议、待提供建议名称、建议理由或不提供理由。
- [Tailwind → TeaCSS](tailwind-to-teacss.md):Tailwind v4 工具类到 TeaCSS 写法的逐族对照。
