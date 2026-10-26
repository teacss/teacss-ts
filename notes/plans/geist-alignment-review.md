# Geist 0.8.5 独立审阅

2026-10-19，比较基线与 HEAD 均为 `02efdf0f6574473ea73429fdb2350e35ce54842e`，
范围为本轮 staged、unstaged 与 untracked 任务文件，不使用 merge-base；排除本地 todo 与构建缓存。
两位未参与实现的审阅者使用相同快照、原始规格、用户后续决定与 rubric，独立检查实现和需求遗漏。

## Intent

> 两点都按你的建议来：加载按钮用普通 span 包裹内容，所有内置主色板在明暗模式下优先保证 4.5:1，允许调整按钮配色台阶。按 workflow 完成所有剩余 specs，保留有效测试，跑完三浏览器和完整验证，通过后提交并推送。

详细契约为 [Geist 规格](../specs/geist-alignment.md)；外部发布与通知不属于本轮提交推送。

## Reviewers

- gpt-6-astra：无运行时或需求实现缺陷；A11 最终门禁待负责人运行。
- gpt-6-sol：无运行时缺陷；指出规格 §5 原型占位、计划状态过期与 Next 字体中间文件。

## Act on

- gpt-6-sol：将 T1 已选交付方案写回 §5，完成最终门禁后更新计划及 A1–A11 证据。
- gpt-6-sol：Next 的 PostCSS 中间字体已在最终 `.next/static/media` 中出现；在该示例中忽略源目录旁的生成副本，避免重复提交。
- 负责人完整验证发现 Rsbuild 测试夹具缺少新增配置钩子，并意外依赖源码没有相对导入。
  补齐夹具，Node 恢复回归改为实际发布入口；保留所有恢复断言。59 项聚焦测试通过。
  两位审阅者已核对这一测试修正。

- 后续浏览器整合发现 Firefox 将相邻边输出为 `423.5` 与 `423.50001525878906`，
  差值约 0.000015px；网格仍为 1/2/3 列。边缘比较采用 0.001px 浮点容差，
  并新增 LTR/RTL 明确列序断言。原始失败与矩形数据保留在本地验收记录中。

- 后续浏览器整合还发现按钮的 `colors` 过渡包含焦点轮廓，Firefox 强制颜色模式的系统色延迟 100ms。
  保留失败的即时系统色断言，新增先红后绿的单测，将过渡限定为文字、背景和边框颜色。
  修复后 Chromium、Firefox、WebKit 的即时焦点与几何聚焦检查通过。

- Storybook 分区门禁仍选择旧 `look-pressed` 场景，并把新加载示例的相同可访问名称误判为重复。
  迁移到 `press-color`，增加 large/loading 场景，分别验证普通与加载实例各一份；
  继续保留 disabled/ARIA-disabled 的真实键盘行为检查，并验证加载 DOM 的普通 span 与 spinner。

- 负责人截图目检发现真实 `site-cell` 的分隔线仍取文字色，旧浏览器夹具只有空网格，未覆盖该组合。
  单元格改为继承父级边框色；夹具加入四个实际单元格，检查浅深模式、LTR/RTL、默认/自定义线色与真实交点。
  原 baseline fixture 不改，仅增加 `site-cell` 的规格迁移清单项。

## Consider / Noted / Dismissed

无额外待定项。WebKit 不支持 forced-colors 模拟，不能把其跳过记为已通过；Chromium 与 Firefox 覆盖该项。
最终三引擎、Storybook 和完整验证结果由[实施计划](https://github.com/teacss/teacss-ts/blob/6480c88e5269eeeabd91368c4b233d87010f5bbb/docs/plans/geist-alignment.md)记录，审阅者未代跑或代证。

## Agreement map

两位均确认 A1–A10 的实现与测试边界已覆盖，未发现需改动公共契约的缺陷。
文档与生成物意见来自 gpt-6-sol，负责人接受；测试运行环境缺口来自完整验证并已修正。

## 最终聚焦复查

gpt-6-astra 与 gpt-6-sol 使用相同范围再次只读检查按钮颜色过渡、site-cell 线色继承与真实交点、
Firefox 边缘容差和显式列序，以及 Storybook 场景与普通/加载实例断言。
两位均无新增发现，确认没有实质削弱行为断言；完整运行证据仍由负责人负责。
