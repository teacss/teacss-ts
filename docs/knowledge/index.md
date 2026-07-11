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
- [方向码词典](direction-codes.md):集中记录 physical side、logical axis、logical edge 的短码边界,包括 `t/r/b/l`、`x/y` 和 `s/e/u/n` 约定。
- [x/y 轴向别名与家族局部语义](axis-alias-discussion.md):方向缩写重新讨论草案,尚未定稿或切分成 specs。
- [Rule inset component 边界](rule-inset-component-boundary.md):记录 cap/junction shorthand、完整 `junction` 拼写和不提供 component endpoint 细分的决定。
- [Timeline shorthand 边界](timeline-shorthand-boundary.md):不提供 `scroll-timeline:` / `view-timeline:` shorthand，保留完整长名称的 timeline longhand。
- [Generated mask gradient 多层设计](mask-generated-gradient-layers.md):定义 `mask-g-linear`、`mask-g-radial`、`mask-g-conic` 的固定三层 assembly、family overrides、fallback、merge 与迁移边界；当前为待实施方案。
- [Tailwind → TeaCSS](tailwind-to-teacss.md):Tailwind v4 工具类到 TeaCSS 写法的逐族对照。
