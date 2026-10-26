# Design knowledge

从当前实现提炼的可复用规律与研究方向；批准的未来契约放在 [specs](../specs/index.md)。

- [Steps and cubic Bézier easing](steps-and-cubic-bezier-easing.md): literal validation, calculated ranges, parser fixes, and browser conformance gaps.
- [Single-stop linear easing](linear-easing-single-stop.md): specification versions, three-engine observations, and TeaCSS's validation contract.

- [Classes：覆盖规则与性能设计](classes-coverage-principles.md)：当前边界、顺序与覆盖规律、
  固定引擎的性能做法，以及下一版联合覆盖的研究与验证要求。
- [根级角色选择、颜色覆盖与间距缩放](role-schemes-and-density.md)：Radix Themes 的官方设计与固定源码依据，
  TeaCSS 的 html 配色范围、内置色板身份、色值覆盖与间距声明点。
- [角色 CSS 输出基线与根选择模板](role-css-output.md)：旧区域产物基线、单一列表来源、
  普通根选择器及实施时的体积与浏览器验收边界。

- [0.6.1 / 0.6.2 TeaCSS 实施与验收](v0.6.2-implementation.md)：根级配色、统一距离缩放、集成迁移及三引擎验收记录。
- [0.6.3 TeaCSS 实施与验收](v0.6.3-implementation.md)：独立阴影焦点与浮层内容、排版合并、Official / Standard 边界修复及发布检查。

- [Vite 构建里样式表的压缩与预处理开销](vite-build-css-minify.md)：lightningcss 压缩只要约 22 ms、`targets` 不是原因，
  耗时在压缩前的 `preprocessCSS`（约 0.4 s），以及去掉这次预处理的两条路。
- [Rust 引擎下集成层的耗时分布](rust-engine-integration-costs.md)：facade 的 `extendedInfo` 占 78 ms 里的 68 ms（交给 teacss-rs），
  每实例约 80 ms 的冷编译，T1–T3 三处修复的实测，排除的方向，以及两个测量陷阱。2026-10-26 起 teacss-ts 是纯 TypeScript 生态，
  这一条与 PostCSS 耗时里关于 Rust 引擎的部分只作历史记录。
- [TS 引擎下 Vite 构建的耗时分布](ts-engine-build-profile.md)：1000 × 300 构建约 197 ms，差距在一次生成；配置变更深检查约 22 ms（11%），
  要省它得重新设计检测方式；性能迭代于 2026-10-26 停止时的数字。
- [PostCSS 插件比 Vite 插件慢在哪里](postcss-plugin-cost.md)：逐文件完整 `generate` 多花约 176 ms（rs），
  `materializeFonts` 逐条声明扫描约 27 ms，按实测收益排序的候选修复与排除的方向。

- [Storybook 页内学习实施与验收](storybook-learning-implementation.md)：541 个叶子、752 个场景、三引擎开发 / 静态检查、消费代码与性能取舍。
