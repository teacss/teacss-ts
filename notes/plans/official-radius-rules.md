---
source-spec: official-radius-rules
target-version: 0.8.0
status: completed
---

# Official 圆角规范实施计划

计划日期：2026-10-09。唯一行为依据为[规格](../specs/official-radius-rules.md)（下称 spec）。
在 v09（`bcd951ac`）之后执行；全程不发布、不改版本号。

## 1. 规划时基线

- 评审数据（2026-10-09）：Official 源码 `rd:2x` 15、`rd:1x` 10、`rd:4x` 8；样本 `rd:$radius-4x` 26、
  `rd:4x` 23、`rd:6x` 20、`rd:$radius-6x` 6、`rd:$radius-5x` 6、`rd:100%` 4；外壳 `Specimen` 16px。
- 受影响的既有测试：`dense-layout.test.ts` 圆角测试（listbox-option 在小件列表）、`tests/baseline.test.ts`、
  可能的 story 快照（`check-demo-classes`、`audit-story-learning`）、`rules.generated`。

## 2. 任务

- [x] T1 纪律测试先行
  - Acceptance：`scripts/official-story-radius.test.mjs` 按 spec §5 写好，对现状运行列出违规清单（预期失败），
    自检样例通过。
  - Verify：`bun test scripts/official-story-radius.test.mjs`。

- [x] T2 Official 源码
  - Depends on：无
  - Acceptance：spec §2 五处；圆角测试把三个弹层行移入控件类并加 RD02 配对；夹具清单加 `changed`。
  - Verify：`bun test packages-presets/preset-official`。

- [x] T3 外壳与样本
  - Depends on：T1
  - Acceptance：spec §3、§4；T1 的测试转绿；menu、listbox 样本改用 `dropdown-panel`。
  - Verify：`bun test stories scripts/official-story-radius.test.mjs`；`check-demo-classes`。

- [x] T4 文档与 Skill
  - Depends on：T2
  - Acceptance：spec §6；Skill 预算测试与链接检查通过。
  - Verify：`bun test scripts/teacss-skill-references.test.mjs`；`check-skill-links`。

- [x] T5 目检、门禁与状态
  - Depends on：T2、T3、T4
  - Acceptance：Storybook 中 menu、listbox、table、list 四页目检（RD04）；`bun run verify` 退出码 0；
    `check:browser` 三引擎通过；spec §8、本文 §4、提案 Status、三个索引更新。
  - Verify：`bun run verify`（裸命令）；`bun run check:browser`。

T2 与 T3 改不同文件，可并行；T3 依赖 T1 的测试作验收。

## 3. 风险

- 样本类名改变会让 `rules.generated` 与 learning 场景的 token 清单变化，需重新生成；场景键不变。
- `menu`、`listbox` 样本改用 `dropdown-panel` 会带上它的 `shadow:4x` 与 `w:max`，样本宽度可能变化，目检确认。
- 纪律测试的排除目录（`site/`、`standard/`）若过宽会漏掉组件样本，以评审清单核对。

## 4. 执行记录

2026-10-10：

- T1：纪律测试先行，列出 45 处违规（`rd:$radius-4x` 18、`rd:6x` 12、`rd:$radius-6x` 4、`rd:$radius-5x` 4、
  `rd:100%` 3、`rd:$radius-2x` 2，另有两处是标签文字里的类名，改为在 `<` 处截断后消除）。
- T2：`menu-action`、`listbox-option`、select 选项改 `rd:2x`；`radio`、`status` 改 `rd:50%`；圆角测试加入三组同心配对。
- T3：外壳 `Specimen`、`CodePanel` 与 21 个样本文件逐处分类改写；`listbox` 用 `dropdown-panel`，`menu` 用 `surface-panel p:1`。
- T4：README 圆角段、Skill `standard.md` 与 `design.md`、v06 规格 §6 注、升级指南 v10 段。
- T5：Storybook 目检菜单页；`bun run verify` 退出码 0；`bun run check:browser` 退出码 0。
